import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import aspireLogo from '/Aspire.png'
import './App.css'

interface BankAccount {
  id: string
  holderName: string
  balance: number
}

function App() {
  const [accounts, setAccounts] = useState<BankAccount[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [holderName, setHolderName] = useState('')
  const [balance, setBalance] = useState('')

  const currencyFormatter = useMemo(
    () => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }),
    [],
  )

  const fetchBankAccounts = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/bankaccounts')

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: BankAccount[] = await response.json()
      setAccounts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bank accounts')
      console.error('Error fetching bank accounts:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBankAccounts()
  }, [])

  const handleAddAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedName = holderName.trim()
    const parsedBalance = Number(balance)

    if (!trimmedName) {
      setError('Holder name is required.')
      return
    }

    if (!Number.isFinite(parsedBalance)) {
      setError('Balance must be a valid number.')
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      const response = await fetch('/api/bankaccounts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          holderName: trimmedName,
          balance: parsedBalance,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const created: BankAccount = await response.json()
      setAccounts((current) => [...current, created])
      setHolderName('')
      setBalance('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add bank account')
      console.error('Error adding bank account:', err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteAccount = async (id: string) => {
    setDeletingId(id)
    setError(null)

    try {
      const response = await fetch(`/api/bankaccounts/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok && response.status !== 404) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      setAccounts((current) => current.filter((account) => account.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete bank account')
      console.error('Error deleting bank account:', err)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <a
          href="https://aspire.dev"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit Aspire website (opens in new tab)"
          className="logo-link"
        >
          <img src={aspireLogo} className="logo" alt="Aspire logo" />
        </a>
        <h1 className="app-title">Aspire Starter</h1>
        <p className="app-subtitle">Modern distributed application development</p>
      </header>

      <main className="main-content">
        <section className="weather-section" aria-labelledby="accounts-heading">
          <div className="card">
            <div className="section-header">
              <h2 id="accounts-heading" className="section-title">Bank Accounts</h2>
              <div className="header-actions">
                <button
                  className="refresh-button"
                  onClick={fetchBankAccounts}
                  disabled={loading}
                  aria-label={loading ? 'Loading bank accounts' : 'Refresh bank accounts'}
                  type="button"
                >
                  <svg
                    className={`refresh-icon ${loading ? 'spinning' : ''}`}
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2" />
                  </svg>
                  <span>{loading ? 'Loading...' : 'Refresh'}</span>
                </button>
              </div>
            </div>

            {error && (
              <div className="error-message" role="alert" aria-live="polite">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            <form className="account-form" onSubmit={handleAddAccount}>
              <label className="form-field">
                <span>Holder Name</span>
                <input
                  type="text"
                  placeholder="Ex: Joao Silva"
                  value={holderName}
                  onChange={(event) => setHolderName(event.target.value)}
                  disabled={submitting}
                  required
                />
              </label>
              <label className="form-field">
                <span>Balance</span>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  placeholder="Ex: 1200.50"
                  value={balance}
                  onChange={(event) => setBalance(event.target.value)}
                  disabled={submitting}
                  required
                />
              </label>
              <button className="add-button" type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : 'Add Account'}
              </button>
            </form>

            {loading && accounts.length === 0 && (
              <div className="loading-skeleton" role="status" aria-live="polite" aria-label="Loading bank account data">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="skeleton-row" aria-hidden="true" />
                ))}
                <span className="visually-hidden">Loading bank account data...</span>
              </div>
            )}

            {accounts.length > 0 && (
              <div className="table-wrapper">
                <table className="accounts-table">
                  <thead>
                    <tr>
                      <th>Holder</th>
                      <th>Balance</th>
                      <th>Id</th>
                      <th className="actions-col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.map((account) => (
                      <tr key={account.id}>
                        <td>{account.holderName}</td>
                        <td>{currencyFormatter.format(account.balance)}</td>
                        <td className="id-col">{account.id}</td>
                        <td className="actions-col">
                          <button
                            className="delete-button"
                            type="button"
                            disabled={deletingId === account.id}
                            onClick={() => handleDeleteAccount(account.id)}
                          >
                            {deletingId === account.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!loading && accounts.length === 0 && !error && (
              <p className="empty-state" role="status">
                No bank accounts yet. Add your first one above.
              </p>
            )}
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <nav aria-label="Footer navigation">
          <a href="https://aspire.dev" target="_blank" rel="noopener noreferrer">
            Learn more about Aspire<span className="visually-hidden"> (opens in new tab)</span>
          </a>
          <a
            href="https://github.com/dotnet/aspire"
            target="_blank"
            rel="noopener noreferrer"
            className="github-link"
            aria-label="View Aspire on GitHub (opens in new tab)"
          >
            <img src="/github.svg" alt="" width="24" height="24" aria-hidden="true" />
            <span className="visually-hidden">GitHub</span>
          </a>
        </nav>
      </footer>
    </div>
  )
}

export default App
