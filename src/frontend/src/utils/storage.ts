import { HttpAgent } from "@icp-sdk/core/agent";
import { loadConfig } from "../config";
import { StorageClient } from "./StorageClient";

export async function uploadBlob(
  bytes: Uint8Array,
  identity?: unknown,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const config = await loadConfig();
  const agentOptions: Record<string, unknown> = { host: config.backend_host };
  if (identity) {
    agentOptions.identity = identity;
  }
  const agent = new HttpAgent(agentOptions);
  if (config.backend_host?.includes("localhost")) {
    await agent.fetchRootKey().catch(console.warn);
  }
  const client = new StorageClient(
    config.bucket_name,
    config.storage_gateway_url,
    config.backend_canister_id,
    config.project_id,
    agent,
  );
  const { hash } = await client.putFile(bytes, onProgress);
  return hash;
}

export async function getBlobUrl(blobId: string): Promise<string> {
  const config = await loadConfig();
  return `${config.storage_gateway_url}/v1/blob/?blob_hash=${encodeURIComponent(blobId)}&owner_id=${encodeURIComponent(config.backend_canister_id)}&project_id=${encodeURIComponent(config.project_id)}`;
}
