import Constants from "expo-constants";
import { NativeModules } from "react-native";

const FALLBACK_BASE_URL = "http://172.16.30.61:3000";

function isLocalHost(host) {
  return host === "localhost" || host === "127.0.0.1";
}

function isPrivateLanHost(host) {
  return (
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  );
}

function normalizeHost(value) {
  if (!value || typeof value !== "string") {
    return null;
  }

  let host = value.trim();
  host = host.replace(/^[a-z]+:\/\//i, "");
  host = host.split("/")[0];
  host = host.split(":")[0];

  if (!host || isLocalHost(host)) {
    return null;
  }

  return host;
}

function getHostFromScriptURL() {
  const scriptURL = NativeModules?.SourceCode?.scriptURL;

  if (!scriptURL) {
    return null;
  }

  try {
    return normalizeHost(new URL(scriptURL).hostname);
  } catch {
    return null;
  }
}

function getHostFromExpoConfig() {
  const candidates = [
    Constants.expoGoConfig?.debuggerHost,
    Constants.expoConfig?.hostUri,
    Constants.linkingUri,
    Constants.experienceUrl,
    Constants.manifest2?.extra?.expoGo?.debuggerHost,
  ];

  for (const candidate of candidates) {
    const host = normalizeHost(candidate);
    if (host) {
      return host;
    }
  }

  return null;
}

function safeParseUrl(value) {
  if (!value) {
    return null;
  }

  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function buildBaseUrl() {
  const configuredBaseUrl = Constants.expoConfig?.extra?.BASE_URL;
  const parsedConfiguredUrl = safeParseUrl(configuredBaseUrl);
  const configuredHost = parsedConfiguredUrl?.hostname;

  if (parsedConfiguredUrl && configuredHost && !isLocalHost(configuredHost)) {
    return parsedConfiguredUrl.origin;
  }

  const devHost = getHostFromScriptURL() || getHostFromExpoConfig();

  if (devHost && isPrivateLanHost(devHost)) {
    const protocol = parsedConfiguredUrl?.protocol || "http:";
    const port = parsedConfiguredUrl?.port || "3000";
    return `${protocol}//${devHost}:${port}`;
  }

  return configuredBaseUrl || FALLBACK_BASE_URL;
}

const BASE_URL = buildBaseUrl();
const API_URL = Constants.expoConfig?.extra?.API_URL || `${BASE_URL}/api`;

export { BASE_URL, API_URL };