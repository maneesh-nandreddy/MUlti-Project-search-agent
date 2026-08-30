import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import StatsGrid from './StatsGrid'

vi.mock('axios', () => ({
    default: { get: vi.fn(() => new Promise(() => {})) },
}))

describe('StatsGrid', () => {
    it('renders the default stat labels before the API call resolves', () => {
        render(<StatsGrid />)

        expect(screen.getByText('Total Scraped')).toBeInTheDocument()
        expect(screen.getByText('High Alignment')).toBeInTheDocument()
        expect(screen.getByText('Applications Sent')).toBeInTheDocument()
        expect(screen.getByText('Interviews Booked')).toBeInTheDocument()
    })
})
