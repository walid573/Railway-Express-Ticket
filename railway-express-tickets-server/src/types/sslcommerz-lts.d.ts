declare module "sslcommerz-lts" {
  class SSLCommerzPayment {
    constructor(storeId: string | undefined, storePass: string | undefined, isLive: boolean);
    init(data: Record<string, unknown>): Promise<{ GatewayPageURL?: string }>;
    validate(data: Record<string, unknown>): Promise<unknown>;
  }

  export default SSLCommerzPayment;
}
