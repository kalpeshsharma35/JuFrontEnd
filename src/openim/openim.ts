import { getSDK } from '@openim/wasm-client-sdk';

export const openIM = getSDK({
  coreWasmPath: '/openIM.wasm',
  sqlWasmPath: '/sql-wasm.wasm',
  debug: true,
});