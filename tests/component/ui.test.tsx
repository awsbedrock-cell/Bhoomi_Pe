// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Loader, TableSkeleton } from '../../src/components/ui/Loader'
import { PageHeader } from '../../src/components/ui/PageHeader'
import { BrandLogo } from '../../src/components/brand/BrandLogo'
import { DeskTiles } from '../../src/components/operations/DeskTiles'
import { brand } from '../../src/config/brand'

describe('ui kit components render', () => {
  it('Loader and skeletons announce loading', () => {
    render(<><Loader /><TableSkeleton rows={2} cols={3} /></>)
    expect(screen.getAllByRole('status').length).toBe(2)
  })
  it('PageHeader shows title and back link', () => {
    render(<MemoryRouter><PageHeader title="Title here" backTo="/x" backLabel="Back" /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Title here' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /Back/ }).getAttribute('href')).toBe('/x')
  })
  it('BrandLogo is labelled with the brand name from config', () => {
    render(<BrandLogo />)
    expect(screen.getByRole('img', { name: brand.name })).toBeTruthy()
  })
  it('DeskTiles show only what the role may open', () => {
    const { unmount } = render(<MemoryRouter><DeskTiles role="ADMIN" /></MemoryRouter>)
    const admin = screen.getAllByRole('link').length
    unmount()
    render(<MemoryRouter><DeskTiles role="FINANCE" /></MemoryRouter>)
    expect(screen.getAllByRole('link').length).toBeLessThan(admin)
  })
})
