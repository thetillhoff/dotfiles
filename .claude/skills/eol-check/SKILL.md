---
name: eol-check
description: Check deployed software versions against endoflife.date. Use when asked which versions are deployed, what is outdated, end of life (EOL), out of support, or when a cluster, a database, a VM image or a list of container images needs a support-status review. Includes a script that does the lookup.
---

# End-of-life check

Compare deployed versions with the release cycles of endoflife.date (API v1). The script `scripts/eol-check.sh` does the lookup. Do not write the lookup again.

## Steps

1. Collect the versions as `product version` lines, or as image names (see "Collect").
2. Run the script. It needs `curl` and `jq` on the host.
3. Report the default view of the script: worst rows first, with the markers 🔴 (end of life has passed), 🟡 (end of life within 3 months), ⚪ (not maintained), 🟢 (in support) and ❔ (could not be checked). Keep the markers in the answer. Give the date and the newest cycle. Skip the 🟢 rows unless the user asks.
4. Name the caveats below that apply.

## Script

```sh
~/.claude/skills/eol-check/scripts/eol-check.sh kubernetes 1.33.5 postgresql 17
kubectl ... | ~/.claude/skills/eol-check/scripts/eol-check.sh -i      # image names, one per line
printf 'redis 8.2.3\n' | ~/.claude/skills/eol-check/scripts/eol-check.sh -s 180   # warn window in days
```

- Status: `EOL`, `EOL-SOON` (default window 90 days, about 3 months), `NOT-MAINTAINED`, `OK`, `UNKNOWN`. The default view adds the marker column and sorts the worst rows first.
- The script takes the first dotted number of the tag (`v1.2.3`, `1.29-alpine`, `distroless-v1.37-latest`) and cuts it down (`1.33.5` to cycle `1.33`) until a release cycle matches.
- `-i` maps an image repository to a product with `references/image-products.tsv`. For an image that is not in the file, the script tries the last path segment as a product name or alias at endoflife.date. A hit gets the note "matched by name"; a miss gives `UNKNOWN`. Check each "matched by name" row (see the caveat on image tags) and add a line to the file when the match is right or when you find another product slug. Find slugs with `curl -s https://endoflife.date/api/v1/products | jq -r '.result[].name'`. Aliases (for example `postgres`) also work.
- `-t` prints raw tab-separated output, without markers and without sorting. Use it when another tool reads the result.

## Collect

Run each command read-only. Use `--context` on every `kubectl` call.

```sh
# container images of a cluster, without digests
kubectl --context <ctx> get pods -A -o json | jq -r '[.items[] | (.spec.containers[], .spec.initContainers[]?) | .image] | map(sub("@sha256:.*";"")) | unique | .[]'
# Kubernetes version and node OS
kubectl --context <ctx> get nodes -o json | jq -r '.items[0].status.nodeInfo | "kubernetes \(.kubeletVersion)", "\(.osImage)"'
```

- OTC managed services: `openstack cce cluster list`, `openstack rds instance list` (engine and version), `openstack server list --long` (image name). Use the OTC CLI of the project when one exists.
- Helm chart and Argo CD versions: `kubectl get applications.argoproj.io -A -o json`. The chart version is not the application version. Check the application version.

## Caveats

- Floating tags (`latest`, `stable`, `dev`, `prod`) have no version. The script reports `UNKNOWN`. Resolve the digest or read the version in the running container, then check again.
- Managed services (OTC CCE, RDS) follow the vendor support window, not the upstream window. An upstream EOL for the Kubernetes version of CCE does not mean that CCE has dropped support. Say that, and name the vendor page as the source to check.
- A container image tag can have its own number (for example `boky/postfix:4.4.0` is the image version, not Postfix). Map an image only when the tag is the product version. A name match can be wrong for the same reason (a vendor image with the name of a product), so say which rows are name matches.
- `NOT-MAINTAINED` means no date is published, but the cycle gets no more fixes.
- The data is a public community source. For a decision with cost or risk, confirm the date at the vendor.
