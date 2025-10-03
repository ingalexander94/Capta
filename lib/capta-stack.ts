import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import { GetCalculateDateLambda } from "./lambdas/get-calculate-date-lambda";
import { CalculateDateGateway } from "./gateway/calculate-date-gateway";

export class CaptaStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const getCalculateDataLambda = new GetCalculateDateLambda(this);
    new CalculateDateGateway(this, {
      getCalculateDataLambda,
    });
  }
}
