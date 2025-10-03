import { Construct } from "constructs";
import * as ApiGateway from "aws-cdk-lib/aws-apigateway";
import { CaculateDateGatewayParams } from "../interfaces/gateway-interfaces";

export class CalculateDateGateway extends Construct {
  constructor(scope: Construct, params: CaculateDateGatewayParams) {
    super(scope, "CalculateDateGateway");

    const api = new ApiGateway.RestApi(this, "CaptaApi", {
      restApiName: "Capta API",
      description: "Alexander Peñaloza - Capta API",
      deployOptions: {
        stageName: "prod",
      },
    });

    api.root.addMethod(
      "GET",
      new ApiGateway.LambdaIntegration(params.getCalculateDataLambda, {
        proxy: true,
      }),
      {
        methodResponses: [
          { statusCode: "200" },
          { statusCode: "400" },
          { statusCode: "500" },
        ],
      }
    );
  }
}
