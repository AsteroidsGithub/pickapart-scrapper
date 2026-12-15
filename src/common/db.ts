import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';

export class Database {
    private pool: Pool;

    constructor(connectionString: string) {
        this.pool = new Pool({
            connectionString,
        });
    }

    async connect(): Promise<void> {
        const client = await this.pool.connect();
        client.release();
    }

    async disconnect(): Promise<void> {
        await this.pool.end();
    }

    /**
     * Standard typed query execution using the connection pool
     */
    async query<T extends QueryResultRow = QueryResultRow>(
        text: string,
        params?: unknown[],
    ): Promise<QueryResult<T>> {
        return this.pool.query<T>(text, params);
    }

    /**
     * Helper to fetch a single row or return null
     */
    async queryOne<T extends QueryResultRow = QueryResultRow>(
        text: string,
        params?: unknown[],
    ): Promise<T | null> {
        const result = await this.pool.query<T>(text, params);
        return result.rows[0] ?? null;
    }

    /**
     * Executes multiple queries within a single atomic transaction
     */
    async transaction<T>(
        callback: (client: PoolClient) => Promise<T>,
    ): Promise<T> {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const result = await callback(client);
            await client.query('COMMIT');
            return result;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
}
