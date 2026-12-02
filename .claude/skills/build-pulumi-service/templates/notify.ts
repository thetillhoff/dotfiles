// Mails the full ERROR line of each Lambda, one mail per error type and window. Contract: skill observability, "Alarms and notifications".
// Reference code: mosswood-app internal/notify (Go) and sendpdf api/notify.js (JavaScript). Change runtime, handler and code for your language.
import * as aws from "@pulumi/aws";
import * as pulumi from "@pulumi/pulumi";
// Needs the one DynamoDB table of the service (hash key PK, range key SK, TTL attribute expiresAt) and the data key of the stack.
import { table } from "./dynamodb";
import { grantDataKey } from "./kms";

// The operator must confirm the subscription mail once: SNS sends nothing before that.
export const alarmTopic = new aws.sns.Topic("alarms");

new aws.sns.TopicSubscription("alarms-email", {
  topic: alarmTopic.arn,
  protocol: "email",
  endpoint: new pulumi.Config().require("notificationEmail"),
});

const role = new aws.iam.Role("notify-role", {
  assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({ Service: "lambda.amazonaws.com" }),
});
grantDataKey("notify", role);

new aws.iam.RolePolicyAttachment("notify-logs", {
  role: role.name,
  policyArn: aws.iam.ManagedPolicy.AWSLambdaBasicExecutionRole,
});

new aws.iam.RolePolicy("notify-access", {
  role: role.id,
  policy: pulumi.all([table.arn, alarmTopic.arn]).apply(([tableArn, topicArn]) =>
    JSON.stringify({
      Version: "2012-10-17",
      Statement: [
        { Effect: "Allow", Action: "sns:Publish", Resource: topicArn },
        // The windows are the items with the partition key NOTIFY (internal/notify). Nothing else of the table is reachable.
        {
          Effect: "Allow",
          Action: ["dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem", "dynamodb:Query"],
          Resource: tableArn,
          Condition: { "ForAllValues:StringEquals": { "dynamodb:LeadingKeys": ["NOTIFY"] } },
        },
      ],
    }),
  ),
});

const functionName = "<project>-notify";

const logGroup = new aws.cloudwatch.LogGroup("notify-logs-group", {
  name: `/aws/lambda/${functionName}`,
  retentionInDays: 14,
});

export const notify = new aws.lambda.Function(
  "notify",
  {
    name: functionName,
    role: role.arn,
    runtime: "provided.al2023",
    architectures: ["arm64"],
    handler: "bootstrap",
    code: new pulumi.asset.AssetArchive({ bootstrap: new pulumi.asset.FileAsset("../notify-bootstrap") }),
    timeout: 30,
    memorySize: 128,
    reservedConcurrentExecutions: 2,
    environment: { variables: { TABLE_NAME: table.name, TOPIC_ARN: alarmTopic.arn } },
  },
  { dependsOn: [logGroup] },
);

const schedulerRole = new aws.iam.Role("notify-scheduler-role", {
  assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({ Service: "scheduler.amazonaws.com" }),
});

new aws.iam.RolePolicy("notify-scheduler-invoke", {
  role: schedulerRole.id,
  policy: notify.arn.apply((arn) =>
    JSON.stringify({
      Version: "2012-10-17",
      Statement: [{ Effect: "Allow", Action: "lambda:InvokeFunction", Resource: arn }],
    }),
  ),
});

// Sends the digest of each window that has ended (internal/notify, Flush).
new aws.scheduler.Schedule("notify-flush", {
  name: "<project>-notify-flush",
  flexibleTimeWindow: { mode: "OFF" },
  scheduleExpression: "rate(5 minutes)",
  target: { arn: notify.arn, roleArn: schedulerRole.arn, input: JSON.stringify({ flush: true }) },
});

// Sends every ERROR line of a function to notify. The log group of notify has no subscription: its own error would start a loop.
export function subscribeErrorLines(id: string, fn: aws.lambda.Function) {
  const logGroupName = pulumi.interpolate`/aws/lambda/${fn.name}`;
  const permission = new aws.lambda.Permission(`notify-from-${id}`, {
    action: "lambda:InvokeFunction",
    function: notify.name,
    principal: "logs.amazonaws.com",
    sourceArn: pulumi
      .all([aws.getCallerIdentity({}), aws.getRegion({}), logGroupName])
      .apply(([identity, region, name]) => `arn:aws:logs:${region.name}:${identity.accountId}:log-group:${name}:*`),
  });
  new aws.cloudwatch.LogSubscriptionFilter(
    `${id}-error-lines`,
    {
      logGroup: logGroupName,
      filterPattern: '{ $.level = "ERROR" }',
      destinationArn: notify.arn,
    },
    { dependsOn: [permission] },
  );
}
