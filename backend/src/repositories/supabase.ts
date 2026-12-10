import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export class SupabaseConfigError extends Error {
    constructor(message = 'Faltan las variables de entorno SUPABASE_URL o SUPABASE_KEY.') {
        super(message);
        this.name = 'SupabaseConfigError';
    }
}

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

export function getSupabaseClient(): SupabaseClient {
    const supabaseUrl = process.env.SUPABASE_URL?.trim();
    const supabaseKey = process.env.SUPABASE_KEY?.trim();

    if (!supabaseUrl || !supabaseKey) {
        throw new SupabaseConfigError();
    }

    const cacheSignature = `${supabaseUrl}\n${supabaseKey}`;
    if (!cachedClient || cachedKey !== cacheSignature) {
        cachedClient = createClient(supabaseUrl, supabaseKey);
        cachedKey = cacheSignature;
    }

    return cachedClient;
}
