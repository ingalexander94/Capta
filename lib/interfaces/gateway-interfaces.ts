import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";

export interface CaculateDateGatewayParams {
  getCalculateDataLambda: NodejsFunction;
}
