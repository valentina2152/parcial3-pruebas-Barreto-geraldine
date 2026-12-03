import { expect, test } from '@playwright/test'
import { prestarPorApi, devolverPrestamosDe } from './apoyo.js'

test.afterEach(async ({ request }) => {
    await devolverPrestamosDe(request, 'Daniela Ospina')
    await devolverPrestamosDe(request, 'Juan Felipe Cárdenas')
    await devolverPrestamosDe(request, 'Santiago Morales')
    await devolverPrestamosDe(request, 'Ana María Gómez')
})

test('registrar prestamo', async ({ page }) => {
    await page.goto('/')

    await page.getByLabel('Estudiante', { exact: true })
        .selectOption({ label: 'Daniela Ospina' })

    await page.getByLabel('Libro', { exact: true })
        .selectOption({ label: 'El túnel' })

    await page.getByLabel('Fecha del préstamo')
        .fill('2026-12-01')

    await page.getByRole('button', { name: 'Prestar' }).click()

    await expect(page.getByRole('status')).toHaveText(
        'Préstamo registrado: El túnel para Daniela Ospina. Fecha límite: 2026-12-08'
    )

    await expect(page.getByTestId('prestamos-activos'))
        .toContainText('Daniela Ospina')
})

test('limite de prestamos', async ({ page, request }) => {
    await prestarPorApi(request, 'Juan Felipe Cárdenas',
        'Clean Code', '2026-12-01')

    await prestarPorApi(request, 'Juan Felipe Cárdenas',
        'El túnel', '2026-12-01')

    await prestarPorApi(request, 'Juan Felipe Cárdenas',
        'Cien años de soledad', '2026-12-01')

    await page.goto('/')

    await page.getByLabel('Estudiante', { exact: true })
        .selectOption({ label: 'Juan Felipe Cárdenas' })

    await page.getByLabel('Libro', { exact: true })
        .selectOption({ label: 'Ingeniería de software' })

    await page.getByLabel('Fecha del préstamo')
        .fill('2026-12-01')

    await page.getByRole('button', { name: 'Prestar' }).click()

    await expect(page.getByRole('alert'))
        .toHaveText('El estudiante ya tiene 3 préstamos activos')
})

test('devolver prestamo', async ({ page, request }) => {
    await prestarPorApi(request, 'Santiago Morales',
        'Clean Code', '2026-12-01')

    await page.goto('/')

    await page.getByLabel('Fecha de devolución')
        .fill('2026-12-11')

    await page.getByRole('button', {
        name: 'Devolver Clean Code de Santiago Morales'
    }).click()

    await expect(page.getByRole('status'))
        .toHaveText('Devolución registrada: Clean Code. Multa: $3.000')

    await expect(page.getByRole('button', {
        name: 'Devolver Clean Code de Santiago Morales'
    })).toHaveCount(0)
})

test('libro sin ejemplares', async ({ page }) => {
    await page.goto('/')

    await page.getByLabel('Estudiante', { exact: true })
        .selectOption({ label: 'Ana María Gómez' })

    await page.getByLabel('Libro', { exact: true })
        .selectOption({ label: 'Estructuras de datos en Java' })

    await page.getByLabel('Fecha del préstamo')
        .fill('2026-12-01')

    await page.getByRole('button', { name: 'Prestar' }).click()

    await expect(page.getByRole('alert'))
        .toHaveText('El libro no tiene ejemplares disponibles')
})