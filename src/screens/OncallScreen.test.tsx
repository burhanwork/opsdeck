import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import { OncallScreen } from './OncallScreen'

describe('OncallScreen', () => {
  test('shows Wednesday shift by default', () => {
    render(<OncallScreen />)
    expect(screen.getByText('Sana Malik')).toBeInTheDocument()
    expect(screen.getByText('This shift')).toBeInTheDocument()
  })

  test('selecting another day updates the shift list', async () => {
    const user = userEvent.setup()
    render(<OncallScreen />)

    await user.click(screen.getByRole('tab', { name: /SAT/ }))

    // Weekend rotation swaps the primary responder.
    expect(screen.getByText('Mina Park')).toBeInTheDocument()
    expect(screen.getByText('weekend rotation')).toBeInTheDocument()
    // The Wednesday-only "This shift" heading is gone.
    expect(screen.queryByText('This shift')).not.toBeInTheDocument()
  })
})
