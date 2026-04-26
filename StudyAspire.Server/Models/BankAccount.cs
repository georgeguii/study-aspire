namespace StudyAspire.Server.Models;

public class BankAccount
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string HolderName { get; set; } = string.Empty;
    public decimal Balance { get; set; }
}
