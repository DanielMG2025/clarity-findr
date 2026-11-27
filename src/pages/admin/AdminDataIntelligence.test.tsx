import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { LanguageProvider } from "@/i18n/LanguageContext";

vi.mock("@/components/admin/PillsTab", () => ({ useAdminSession: () => ({ isAdmin: true, checking: false, userId: "u" }) }));
vi.mock("@/modules/intelligence/useForumCoverage", () => ({ useForumCoverage: () => ({ isLoading: false, isError: false, data: undefined }) }));

import AdminDataIntelligence from "./AdminDataIntelligence";

describe("AdminDataIntelligence", () => {
  it("renders the three panels with empty forum data as dashes", () => {
    render(<LanguageProvider><MemoryRouter><AdminDataIntelligence /></MemoryRouter></LanguageProvider>);
    expect(screen.getByRole("heading", { name: "Data Intelligence" })).toBeTruthy();
    for (const h of ["Prices", "Evidence", "Forums"]) expect(screen.getByRole("heading", { name: h })).toBeTruthy();
    expect(screen.getAllByText("—").length).toBe(6);
  });
});
