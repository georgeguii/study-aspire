using Microsoft.EntityFrameworkCore;
using StudyAspire.Server.Models;

namespace StudyAspire.Server.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<BankAccount> BankAccounts => Set<BankAccount>();
}
