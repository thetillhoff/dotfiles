---
name: aws
description: >
  IAM policy patterns and AWS best practices. Use when writing or reviewing
  IAM policies, CloudFormation IAM resources, KMS key policies, or any AWS
  permission/condition configuration. Also use to diagnose a failing Lambda app
  (generic error page, Cognito or IAM denial) and to write CloudFront Functions.
  Also use for AWS credentials (`assume`, Granted, SSO login), Pulumi, CDK and
  any other infrastructure-as-code work.
---

## IAM Condition Keys

**Set-valued keys require `ForAnyValue:` prefix** — single-value operators (`StringEquals`, `ArnLike`, etc.) silently fail on set-valued keys.

Common set-valued keys:
- `kms:ResourceAliases` → `ForAnyValue:StringEquals`
- `aws:TagKeys` → `ForAnyValue:StringEquals`
- `aws:RequestTag` when multi-valued → `ForAnyValue:StringEquals`
- `sts:TransitiveTagKeys` → `ForAnyValue:StringEquals`

```yaml
# Wrong — silently matches nothing
Condition:
  StringEquals:
    "kms:ResourceAliases": "alias/my-key"

# Correct
Condition:
  "ForAnyValue:StringEquals":
    "kms:ResourceAliases": "alias/my-key"
```

## KMS Cross-Account Sharing

To share a CMK-encrypted snapshot/AMI cross-account, the **source account role** needs:

```yaml
- kms:DescribeKey
- kms:CreateGrant       # lets EC2 use the key on behalf of the target
- kms:ReEncrypt*
```

Condition to scope to a specific key by alias:

```yaml
Condition:
  "ForAnyValue:StringEquals":
    "kms:ResourceAliases": "alias/<key-alias>"
```

AWS-managed keys (`aws/ebs`, etc.) **cannot** be shared cross-account — always use a CMK.

## EC2 Packer AMI Build (encrypt_boot)

When `encrypt_boot = true`, Packer calls `ec2:CopyImage` in the **build account** (not just destination accounts). Add it to the builder role alongside `ec2:CreateImage`.

## Least Privilege Patterns

- Scope KMS by alias condition rather than key ARN — survives key rotation.
- Scope EC2 by `aws:RequestedRegion` to prevent unintended cross-region actions.
- Use `aws:ResourceAccount` on cross-account trust policies to prevent confused deputy.

## S3 reads need `s3:ListBucket` for a clean "not found"

Without `s3:ListBucket` on the bucket, `GetObject` of a missing key answers 403 `AccessDenied`, not `NoSuchKey`. Code that maps `NoSuchKey` to "missing" then throws, and the caller sees a 500. Grant `ListBucket` on the bucket ARN (not `/*`) to every role that reads a key that may not exist.

## Read-only diagnosis of a Lambda app

- `aws logs filter-log-events --log-group-name /aws/lambda/<fn>` shows the real error behind a generic page message. A missing IAM action looks like "could not ...".
- CloudTrail `lookup-events` shows why a Cognito call failed.
- `aws iam simulate-principal-policy` shows what a Lambda role may do.
- `aws cloudfront test-function` runs a viewer-request Function on the real runtime.
- `aws logs tail` has no `--until`. For a time window use `filter-log-events` with `--start-time $(date -d <ISO time> +%s)000` and `--end-time`. In a command for the user, set `export AWS_PAGER=` first, or the pager hides the output.
- An API Gateway 5xx alarm with `Errors` and `Throttles` at 0 on the function means the function itself answered 5xx (a deliberate 503 such as maintenance mode) or API Gateway rejected the response. The built-in `5xx` metric has no path and no status split: turn on the access log of the stage.

## One-time timers with EventBridge Scheduler

- An `at(...)` schedule with `ActionAfterCompletion: DELETE` replaces a frequent sweep: one schedule per item and due time.
- Give each due time its own schedule name (for example `<kind>-<id>.<epochSecond>`), create only, and treat `ConflictException` as "exists". A check that updates its own running schedule can lose the update to the delete after completion. Make each check idempotent: it reads the state, so an early or second timer does no harm.
- `at()` takes whole seconds. Round the due time up, or the timer fires up to 1 s early. A past time is invalid: move it to now plus a margin.
- A function that the timers invoke needs a fixed `name`, with its ARN built from account and region: a function cannot hold its own ARN. Pulumi then cannot replace it create-before-delete (name conflict).

## CloudFront Functions are not Node

They run on `cloudfront-js-2.0`. A Node test does not prove that the code compiles there: the runtime rejects `catch {}` without a binding.

## Credentials with Granted (`assume`)

- `assume` sets credentials in the current shell. Never pipe it: a pipe forks a subshell. Hide its noise with a redirect (`>/dev/null 2>&1`).
- Assume and check in one Bash call: `source assume "<profile>"; aws sts get-caller-identity`.
- Without a valid SSO session, `source assume` waits for a browser login and prints a device code. The Bash call goes to the background after 120 seconds. Print the URL and the code to the user, wait for the "completed" notice, then read the output file. Strip colour codes with `sed 's/\x1b\[[0-9;]*m//g'`.
- Each Bash call is a new shell, so a login that the user ran with `!` does not reach it. Run `source assume` again in the same call as the command. The cached SSO session makes it return at once. Do not ask for a second login.
- `Collection ... is locked` followed by a failed `aws sts` means a locked keyring. Ask the user to unlock it and to run `! granted sso login --sso-start-url <url> --sso-region <region>`.

## Infrastructure as Code

- Do not use L1 `Cfn*` constructs, `node.defaultChild` escape hatches, intrinsic functions or dynamic references (`{{resolve:...}}`). Exception: the project already uses raw CloudFormation.
- Use the IaC tool of the project. Use Terraform only when the project already uses it. For new infrastructure, use AWS CDK or Pulumi, with TypeScript.
- When an L2 construct lacks a setting, look for another L2 construct. Example: a `HttpStage` with `throttle` instead of a `CfnStage` override.
- Do not pass a secret value through the template. Grant read access to the secret and read it at runtime.

## Pulumi

- The CLI on this machine is logged in to an S3 backend. Without AWS credentials, `pulumi new` fails with `no EC2 IMDS role found`. Scaffold with `PULUMI_BACKEND_URL=file://~ pulumi new <template> --generate-only`.
- `@pulumi/pulumi` rejects TypeScript 7: install `typescript@5`.
- An import can write state that the code does not hold. `pulumi import` protects each resource: pass `--protect=false` when the code has no `protect`.
