export const DATACONNECT_EMULATOR_HOST = process.env.NEXT_PUBLIC_DATACONNECT_EMULATOR_HOST || 'http://localhost:50001';
export const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'demo-micursoaldia';
export const LOCATION = process.env.NEXT_PUBLIC_FIREBASE_LOCATION || 'us-central1';
export const SERVICE_ID = process.env.NEXT_PUBLIC_FIREBASE_SERVICE_ID || 'micursoaldiasqlconnect';
export const CONNECTOR_ID = 'schooladmin';

const BASE_URL = `${DATACONNECT_EMULATOR_HOST}/v1alpha/projects/${PROJECT_ID}/locations/${LOCATION}/services/${SERVICE_ID}/connectors/${CONNECTOR_ID}`;

export interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

export async function executeDataConnectQuery<T>(
  operationName: string,
  variables: Record<string, unknown> = {}
): Promise<GraphQLResponse<T>> {
  try {
    const res = await fetch(`${BASE_URL}:executeQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `projects/${PROJECT_ID}/locations/${LOCATION}/services/${SERVICE_ID}/connectors/${CONNECTOR_ID}`,
        operationName,
        variables,
      }),
      cache: 'no-store',
    });
    if (!res.ok) return { errors: [{ message: await res.text() }] };
    return (await res.json()) as GraphQLResponse<T>;
  } catch (error) {
    return { errors: [{ message: error instanceof Error ? error.message : 'Error DataConnect' }] };
  }
}

export async function executeDataConnectMutation<T>(
  operationName: string,
  variables: Record<string, unknown> = {}
): Promise<GraphQLResponse<T>> {
  try {
    const res = await fetch(`${BASE_URL}:executeMutation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `projects/${PROJECT_ID}/locations/${LOCATION}/services/${SERVICE_ID}/connectors/${CONNECTOR_ID}`,
        operationName,
        variables,
      }),
      cache: 'no-store',
    });
    if (!res.ok) return { errors: [{ message: await res.text() }] };
    return (await res.json()) as GraphQLResponse<T>;
  } catch (error) {
    return { errors: [{ message: error instanceof Error ? error.message : 'Error DataConnect' }] };
  }
}

export async function checkEmulatorHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${DATACONNECT_EMULATOR_HOST}/`, { method: 'GET' });
    return res.status < 500;
  } catch {
    return false;
  }
}
