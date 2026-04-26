using Microsoft.EntityFrameworkCore;
using StudyAspire.Server.Data;
using StudyAspire.Server.Models;

namespace StudyAspire.Server.Repositories;

public class BankAccountRepository(AppDbContext context) : IBankAccountRepository
{
    public Task<List<BankAccount>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return context.BankAccounts
            .AsNoTracking()
            .OrderBy(account => account.HolderName)
            .ToListAsync(cancellationToken);
    }

    public async Task<BankAccount> AddAsync(BankAccount account, CancellationToken cancellationToken = default)
    {
        context.BankAccounts.Add(account);
        await context.SaveChangesAsync(cancellationToken);
        return account;
    }

    public async Task<bool> DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var account = await context.BankAccounts.FindAsync([id], cancellationToken);
        if (account is null)
        {
            return false;
        }

        context.BankAccounts.Remove(account);
        await context.SaveChangesAsync(cancellationToken);
        return true;
    }
}
