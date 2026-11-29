# Longhorn

## Deleting a PVC leaves an orphan PV and a Longhorn volume

A `Retain` StorageClass leaves two objects behind after a PVC delete: a PV in phase `Released`, and the `volumes.longhorn.io` resource with its replicas. The replicas keep their full scheduled reservation on each node, even for an almost empty volume. The cost is scheduling headroom, not disk.

Clean up needs both deletes. The PV delete alone does not remove the Longhorn volume:

```sh
kubectl delete pv <pv-name>
kubectl -n longhorn delete volumes.longhorn.io <pv-name>
```

- An orphan shows `STATE: detached` and `ROBUSTNESS: unknown`. A detached volume that a workload still needs looks the same. Confirm that the PV is `Released` with an empty claim before you delete anything.
- The `orphans.longhorn.io` CRD tracks stray replica directories on disk. It does not track these volumes.

## Replace or drain nodes

- The drain rebuilds replicas only for attached volumes (`nodeDrainPolicy: block-for-eviction` blocks until each replica exists on another node).
- The drain skips detached volumes. A detached volume with all replicas on the outgoing nodes is lost. Attach each one in maintenance mode first, so it rebuilds.
- Remove nodes one at a time. Check that all volumes are `healthy` between nodes.

## Upgrades

- Upgrade one minor at a time. Create a Longhorn system backup first, and check that all volumes are `healthy`.
- A manager upgrade does not upgrade the volume engines. `defaultSettings.concurrentAutomaticEngineUpgradePerNodeLimit: 1` upgrades them by itself, one per node.
- The default `networkPolicies` (rendered since chart 1.12.1) block Prometheus from scraping longhorn-manager on `:9500`. Set `restrictInternalTraffic: false`, or set `metricsScrapeSources`.
- Longhorn never prunes the backups of a deleted volume. List `backupvolumes.longhorn.io` and delete the stale ones by hand.

## Backups

- `failed to acquire lock backupstore/volumes/... please try again later` means two backup operations on one volume at once, for example a second run while the retention cleanup of the first still deletes. A RecurringJob Job retries the whole run (`backoffLimit: 3`), and each retry backs up every volume again, which makes the collisions worse. A system backup collides with it as well.
- Alert on `time() - longhorn_volume_last_backup_at`, not on `longhorn_backup_state == 4`: a Backup object in state Error stays until someone deletes it, so that alert keeps firing after a later backup succeeds.
- `longhorn_backup_target_status` has one series per `condition`; `condition="unavailable"` is 1 while the target is down.
- A `system-backup` RecurringJob with `volume-backup-policy: if-not-present` also takes a new volume backup of every volume whose newest backup is outdated, so it repeats the volume backup job. On a large volume that backup collides with the slow backup deletion of the volume job (type-2 lock, hours on Backblaze). Use `volume-backup-policy: disabled`: a system restore uses the newest existing backup of each volume. Find the lock holder in the instance-manager logs: `contains locks [{... type: 2, acquired: true ...}]`.

## Disk use: snapshots, not data

- Find a full node disk with `kubectl get volumes.longhorn.io,nodes.longhorn.io,snapshots.longhorn.io -A`. Use `-A`: the namespace can differ from the default `longhorn-system`.
- `storageAvailable` and `storageMaximum` of `nodes.longhorn.io` (`.status.diskStatus`) show the disk. Each replica holds the full snapshot chain, so the node disk use is about the sum of `snapshots.longhorn.io` `.status.size` of all volumes. `talosctl usage` shows the sparse replica files at apparent size (over 1 TB): ignore it.
- `system-backup` creates one snapshot per volume per day and never deletes it. Each snapshot keeps the blocks that changed since the one before. Counter with a RecurringJob of task `snapshot-delete` (`retain`) that runs after it. `snapshot-cleanup` ignores `retain` and does not remove user-created snapshots.
- `replica-auto-balance` (`least-effort`, `best-effort`) only spreads the replicas of one volume over different nodes. It never levels the disk use of the nodes, so a volume that already has its replicas on 2 nodes never moves. `replica-auto-balance-disk-pressure-percentage` moves replicas between disks of the same node only, so it does nothing with one disk per node. Level the nodes by hand, and move only the replica that is not on the node of the pod (`dataLocality: best-effort` keeps the local one). Do not use `spec.evictionRequested` on one replica: Longhorn resets it and can delete the new replica instead of the old one. Set `numberOfReplicas` +1, wait for 3 healthy replicas, delete the old replica, set `numberOfReplicas` back.
- Longhorn marks a disk not schedulable below `storage-minimal-available-percentage` (default 25, keep it on a shared root disk). Alert on `longhorn_disk_status{condition="schedulable"} == 0`: it fires before a filesystem alert at 85%.
- The usage of a PVC filesystem needs no Prometheus: `kubectl get --raw /api/v1/nodes/<node>/proxy/stats/summary`, then `.pods[].volume[]` with `pvcRef` and `usedBytes`. A RWX volume is missing there.

## A stale attachment ticket pins an RWX volume to another node

A foreign ticket on a Longhorn RWX volume (`kubectl get volumeattachments.longhorn.io -n longhorn <pvc> -o jsonpath='{.spec.attachmentTickets}'`) keeps the volume on that node. The share-manager stays stopped, and every mount hangs in `ContainerCreating`. Remove the foreign ticket. A job that waits on such a mount shows `Running` for ever, so give long waits a timeout.
