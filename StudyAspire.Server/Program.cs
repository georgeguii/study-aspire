using Microsoft.EntityFrameworkCore;
using StudyAspire.Server.Data;
using StudyAspire.Server.Models;
using StudyAspire.Server.Repositories;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();

builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();

var connectionString = builder.Configuration.GetConnectionString("appdata")
    ?? throw new InvalidOperationException("Connection string 'appdata' was not found.");

builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));
builder.Services.AddScoped<IBankAccountRepository, BankAccountRepository>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

var api = app.MapGroup("/api");

api.MapGet("bankaccounts", async (IBankAccountRepository repository, CancellationToken cancellationToken) =>
{
    var accounts = await repository.GetAllAsync(cancellationToken);
    return Results.Ok(accounts);
})
.WithName("GetBankAccounts");

api.MapPost("bankaccounts", async (CreateBankAccountRequest request, IBankAccountRepository repository, CancellationToken cancellationToken) =>
{
    if (string.IsNullOrWhiteSpace(request.HolderName))
    {
        return Results.BadRequest("HolderName is required.");
    }

    var account = new BankAccount
    {
        HolderName = request.HolderName.Trim(),
        Balance = request.Balance
    };

    var created = await repository.AddAsync(account, cancellationToken);
    return Results.Created($"/api/bankaccounts/{created.Id}", created);
})
.WithName("AddBankAccount");

api.MapDelete("bankaccounts/{id:guid}", async (Guid id, IBankAccountRepository repository, CancellationToken cancellationToken) =>
{
    var deleted = await repository.DeleteAsync(id, cancellationToken);
    return deleted ? Results.NoContent() : Results.NotFound();
})
.WithName("DeleteBankAccount");

app.MapDefaultEndpoints();

app.UseFileServer();

app.Run();

record CreateBankAccountRequest(string HolderName, decimal Balance);
