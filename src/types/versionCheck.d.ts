// react-native-version-check ships no type declarations, which left its import
// as an implicit `any` error under strict mode.
declare module 'react-native-version-check' {
  export interface NeedUpdateResult {
    isNeeded: boolean;
    currentVersion: string;
    latestVersion: string;
    storeUrl: string;
  }

  export interface NeedUpdateOptions {
    currentVersion?: string;
    latestVersion?: string;
    depth?: number;
    provider?: string;
    country?: string;
    packageName?: string;
    ignoreErrors?: boolean;
  }

  const VersionCheck: {
    needUpdate(options?: NeedUpdateOptions): Promise<NeedUpdateResult>;
    getStoreUrl(options?: {
      appID?: string;
      appName?: string;
      packageName?: string;
      country?: string;
      ignoreErrors?: boolean;
    }): Promise<string>;
    getCurrentVersion(): string;
    getLatestVersion(options?: NeedUpdateOptions): Promise<string>;
    getCountry(): Promise<string>;
    getPackageName(): string;
  };

  export default VersionCheck;
}
