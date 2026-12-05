import Redis from 'ioredis';

export interface RedisConfig {
    host: string;
    port: number;
    password?: string;
}

export class RedisCacheProvider {
    private client: Redis;

    constructor(config: RedisConfig) {
        this.client = new Redis({
            host: config.host,
            port: config.port,
            password: config.password,
            lazyConnect: true,
            // note: maxLoadRetryTime is not an ioredis option; maxRetriesPerRequest is the real one
            maxRetriesPerRequest: 3,
        });

        this.client
            .on('error', (err: Error) => {
                console.error('Redis server error:', err.message);
            })
            .connect()
            .catch((err: Error) => {
                console.error('Redis connection error:', err.message);
            });
    }

    set(key: string, value: string, ttl: number): Promise<'OK'> {
        return this.client.set(key, value, 'EX', ttl);
    }

    get(key: string): Promise<string | null> {
        return this.client.get(key);
    }

    del(key: string): Promise<number> {
        return this.client.del(key);
    }

    sAdd(key: string, value: string): Promise<number> {
        return this.client.sadd(key, value);
    }

    sIsMember(key: string, value: string): Promise<number> {
        return this.client.sismember(key, value)
    }

    sMembers(key: string): Promise<string[]> {
        return this.client.smembers(key);
    }

    sRem(key: string, value: string): Promise<number> {
        return this.client.srem(key, value);
    }
}
