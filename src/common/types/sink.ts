export interface DataSink<T> {
    accept(data: T): Promise<void>;
    reject(data: T): Promise<void>;
}
