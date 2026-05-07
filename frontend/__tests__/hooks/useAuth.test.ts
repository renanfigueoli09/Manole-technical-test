import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "@/hooks/useAuth";

vi.mock("@/lib/api", () => ({
  default: {
    post: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
  },
}));

import api from "@/lib/api";

describe("useAuth", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("deve iniciar como não autenticado quando não há token", async () => {
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
  });

  it("deve iniciar como autenticado quando há token no localStorage", async () => {
    localStorage.setItem("access_token", "existing-token");
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(true);
  });

  it("deve autenticar e salvar token no localStorage após login bem-sucedido", async () => {
    (api.post as any).mockResolvedValue({
      data: {
        access_token: "new-jwt-token",
        token_type: "Bearer",
        expires_in: "1d",
      },
    });

    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.login({
        clientId: "test-id",
        clientSecret: "test-secret",
      });
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(localStorage.getItem("access_token")).toBe("new-jwt-token");
  });

  it("deve definir erro e lançar exceção em caso de falha no login", async () => {
    (api.post as any).mockRejectedValue({
      response: { data: { message: "Credenciais inválidas" } },
    });

    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      try {
        await result.current.login({
          clientId: "wrong",
          clientSecret: "wrong",
        });
      } catch {}
    });

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.error).toBe("Credenciais inválidas");
    });
  });

  it("deve desautenticar e remover token ao fazer logout", async () => {
    localStorage.setItem("access_token", "some-token");
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.isAuthenticated).toBe(true));

    act(() => {
      result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("access_token")).toBeNull();
  });
});
