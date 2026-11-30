import { expect, type Page, type Request } from '@playwright/test';

interface InsertQueryBody {
    rootSchemaName?: string;
    RootSchemaName?: string;
    columnValues?: { items?: Record<string, { parameter?: { value?: unknown } }> };
    ColumnValues?: { Items?: Record<string, { Parameter?: { Value?: unknown } }> };
}

function isDealInsert(request: Request, origin: string, title: string): boolean {
    const url = new URL(request.url());
    if (url.origin !== origin || request.method() !== 'POST'
        || !/\/DataService\/json\/(?:reply|SyncReply)\/InsertQuery\/?$/i.test(url.pathname)) {
        return false;
    }

    let body: InsertQueryBody | null;
    try {
        body = request.postDataJSON();
    } catch {
        return false;
    }
    const columns = ['Title', 'TitleB2b', 'SmTitleB2b'];
    return (body?.rootSchemaName ?? body?.RootSchemaName) === 'Opportunity'
        && columns.some(column => (body?.columnValues?.items?.[column]?.parameter?.value
            ?? body?.ColumnValues?.Items?.[column]?.Parameter?.Value) === title);
}

export async function saveNewDeal(page: Page, buttonSelector: string, title: string): Promise<void> {
    const origin = new URL(page.url()).origin;
    const [response] = await Promise.all([
        page.waitForResponse(candidate => isDealInsert(candidate.request(), origin, title), { timeout: 15_000 }),
        page.locator(buttonSelector).click(),
    ]);
    expect(response.ok(), `InsertQuery для сделки «${title}»: HTTP ${response.status()}`).toBe(true);
    const result: unknown = await response.json();
    expect(result, `CRM должна подтвердить создание сделки «${title}»`).toEqual(
        expect.objectContaining({ success: true }),
    );
}
