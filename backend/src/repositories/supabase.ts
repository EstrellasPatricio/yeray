import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

function readSupabaseConfig(): { url: string; key: string } {
    const supabaseUrl = process.env.SUPABASE_URL?.trim();
    const supabaseKey = process.env.SUPABASE_KEY?.trim();

    if (!supabaseUrl || !supabaseKey) {
        throw new Error('Faltan las variables de entorno SUPABASE_URL o SUPABASE_KEY en el archivo .env');
    }

    return { url: supabaseUrl, key: supabaseKey };
}

export function isSupabaseConfigured(): boolean {
    return Boolean(process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_KEY?.trim());
}

/**
 * Crea o devuelve el cliente singleton de Supabase de forma perezosa,
 * evitando fallos al importar módulos en entornos sin credenciales (p. ej. pruebas).
 */
export function getSupabaseClient(): SupabaseClient {
    if (!cachedClient) {
        const { url, key } = readSupabaseConfig();
        cachedClient = createClient(url, key, {
            auth: {
                persistSession: false,
                autoRefreshToken: false,
            },
        });
    }
    return cachedClient;
}

/**
 * Crea un cliente por petición opcionalmente autenticado con el Bearer del usuario
 * para que las políticas RLS de Supabase apliquen `auth.uid()` cuando corresponda.
 */
export function createScopedSupabaseClient(accessToken?: string): SupabaseClient {
    const { url, key } = readSupabaseConfig();
    return createClient(url, key, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        },
        ...(accessToken ? { global: { headers: { Authorization: `Bearer ${accessToken}` } } } : {}),
    });
}

/** Comprueba que el cliente puede consultar la base de datos en Supabase. */
export async function verificarConexionBD(): Promise<boolean> {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('domains').select('id').limit(1);

    if (error) {
        throw new Error(`Error al conectar con Supabase: ${error.message}`);
    }

    return true;
}
