    // import { drizzle } from 'drizzle-orm/postgres-js';
    // import postgres from 'postgres';
    // import { uploads } from '@/db/schema';

    // const connectionString = process.env.DATABASE_URL;
    // const client = postgres(connectionString, { 
    //   ssl: 'require',
    //   max: 1 
    // });
    // export const db = drizzle(client);

    // export { uploads };

    import { drizzle } from 'drizzle-orm/postgres-js';
    import postgres from 'postgres';
    import * as dotenv from 'dotenv';
    import { uploads } from '@/db/schema';

    dotenv.config({ path: '.env.local' });

    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
      throw new Error('DATABASE_URL not found in environment variables');
    }

    const client = postgres(connectionString, { 
      ssl: 'require',
      max: 1,
      prepare: false // Add this for better compatibility
    });

    export const db = drizzle(client);
    export { uploads };
