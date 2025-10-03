import { Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { Construct } from "constructs";

export class GetCalculateDateLambda extends NodejsFunction {
  constructor(scope: Construct) {
    super(scope, "CalculateDateLambda", {
      runtime: Runtime.NODEJS_22_X,
      memorySize: 256,
      bundling: {
        minify: true,
        sourceMap: true,
      },
      entry: "src/lambda/calculateDateLambda.ts",
      handler: "handler",
      environment: {
        TIMEZONE: "America/Bogota",
        HOLIDAYS_URL: "https://content.capta.co/Recruitment/WorkingDays.json",
      },
    });
  }
}
