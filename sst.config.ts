/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "sst-demo-aws",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: ["production"].includes(input?.stage),
      home: "aws",
    };
  },
  async run() {
    const table = new sst.aws.Dynamo("ProductsTable", {
      fields: {
        id: "string",
      },
      primaryIndex: {
        hashKey: "id",
      }
    });

    const bucket = new sst.aws.Bucket("ImageBucket", {
      public: true,
    });

    const email = new sst.aws.Email("AuthEmail", {
      sender: process.env.SENDER_EMAIL,
    });

    const auth = new sst.aws.Auth("Auth", {
      issuer: {
        handler: "auth/index.handler",
        link: [email],
      },
    });

    const site = new sst.aws.Nextjs("EcommerceSite", {
      link: [table, bucket, auth],
    });

    return {
      url: site.url,
    }
  },
});
