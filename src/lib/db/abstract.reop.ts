import { Model, QueryFilter, QueryOptions } from "mongoose";

export interface FindOptions {
  skip?: number;
  limit?: number;
  sort?: Record<string, 1 | -1>;
}

export abstract class AbstractRepo<T> {
  constructor(protected readonly model: Model<T>) { }

  async create(data: T) {
    return this.model.create(data);
  }

  async update(filter: QueryFilter<T>, newData: Partial<T>, options?: QueryOptions<T>) {
    return this.model.findOneAndUpdate(filter, newData, options)
  }

  async delete(filter: QueryFilter<T>) {
    return this.model.deleteOne(filter)
  }

  async getOne(filter: QueryFilter<T>) {
    return this.model.findOne(filter)
  }

  async getById(id: string) {
    return this.model.findById(id)
  }

  async find(filter: QueryFilter<T>, options: FindOptions = {}) {
    return this.model
      .find(filter)
      .sort(options.sort ?? { createdAt: -1 })
      .skip(options.skip ?? 0)
      .limit(options.limit ?? 10)
  }

  async count(filter: QueryFilter<T>) {
    return this.model.countDocuments(filter)
  }
}
