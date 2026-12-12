import { useNetworkState } from 'expo-network';

/**
 * True only when the phone says for sure that there is no connection.
 * `isInternetReachable` is null while the system is still checking; we do not
 * want a banner flashing on every start-up, so "unknown" counts as online.
 */
export function useIsOffline(): boolean {
  const network = useNetworkState();
  return network.isConnected === false || network.isInternetReachable === false;
}
