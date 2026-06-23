import { User } from '../../../domain/user/entities/user.entity';
import { UserId } from '../../../domain/user/value-objects/user-id.vo';
import { Email } from '../../../domain/user/value-objects/email.vo';
import { UserRepository } from '../../../domain/user/ports/user-repository.interface';

export class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<string, User>();

  findById(id: UserId): Promise<User | null> {
    return Promise.resolve(this.users.get(id.toString()) ?? null);
  }

  findByEmail(email: Email): Promise<User | null> {
    return Promise.resolve(
      Array.from(this.users.values()).find((u) => u.getEmail().equals(email)) ??
        null,
    );
  }

  save(user: User): Promise<void> {
    this.users.set(user.getId().toString(), user);
    return Promise.resolve();
  }
}
