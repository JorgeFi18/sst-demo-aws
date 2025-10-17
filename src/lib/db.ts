import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { Resource } from "sst";

const db = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(db);

export default docClient;