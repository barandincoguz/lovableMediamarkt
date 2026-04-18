
export function app_url(path = ""): string {
  const config = useRuntimeConfig();
  const appConfig = useAppConfig()
  const baseUrl = config.public.appUrl ?? `http://localhost:3000`;
  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}


