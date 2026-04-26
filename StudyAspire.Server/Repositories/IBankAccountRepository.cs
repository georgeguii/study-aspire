using StudyAspire.Server.Models;

namespace StudyAspire.Server.Repositories;

public interface IBankAccountRepository
{
    Task<List<BankAccount>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<BankAccount> AddAsync(BankAccount account, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}
