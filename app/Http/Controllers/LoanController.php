<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLoanRequest;
use App\Http\Requests\UpdateLoanRequest;
use App\Models\Book;
use App\Models\Loan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class LoanController extends Controller
{
    // GET /api/loans - semua peminjaman
    public function index(): JsonResponse
    {
        $loans = Loan::with(['book:id,judul', 'user:id,name'])->latest()->get();

        return response()->json($loans);
    }

    // GET /api/loans/{id} - satu peminjaman
    public function show(int|string $id): JsonResponse
    {
        return response()->json($this->findLoan($id)->load(['book:id,judul', 'user:id,name']));
    }

    // POST /api/loans - catat peminjaman (stok buku berkurang 1)
    public function store(StoreLoanRequest $request): JsonResponse
    {
        $data = $request->validated();

        $loan = DB::transaction(function () use ($request, $data) {
            $book = Book::lockForUpdate()->findOrFail($data['book_id']);

            if ($book->stok < 1) {
                throw ValidationException::withMessages([
                    'book_id' => 'Stok buku sedang habis.',
                ]);
            }

            $book->decrement('stok');

            // user_id otomatis diisi dengan ID pengguna yang login
            return $request->user()->loans()->create([
                'book_id'         => $book->id,
                'tanggal_pinjam'  => $data['tanggal_pinjam'],
                'tanggal_kembali' => $data['tanggal_kembali'] ?? null,
                'status'          => 'Dipinjam',
            ]);
        });

        return response()->json($loan->load('book:id,judul'), 201);
    }

    // PATCH /api/loans/{id} - ubah peminjaman milik sendiri
    public function update(UpdateLoanRequest $request, int|string $id): JsonResponse
    {
        $loan = $this->findOwnedLoan($request, $id);
        $data = $request->validated();

        DB::transaction(function () use ($loan, $data) {
            // Stok menyesuaikan kalau status berubah
            if (isset($data['status']) && $data['status'] !== $loan->status) {
                $book = Book::lockForUpdate()->find($loan->book_id);

                if ($data['status'] === 'Dikembalikan') {
                    $book->increment('stok');
                } else {
                    if ($book->stok < 1) {
                        throw ValidationException::withMessages([
                            'status' => 'Stok buku sedang habis.',
                        ]);
                    }
                    $book->decrement('stok');
                }
            }

            $loan->update($data);
        });

        return response()->json($loan->load('book:id,judul'));
    }

    // DELETE /api/loans/{id} - hapus peminjaman milik sendiri
    public function destroy(Request $request, int|string $id): JsonResponse
    {
        $loan = $this->findOwnedLoan($request, $id);

        DB::transaction(function () use ($loan) {
            // Buku yang masih dipinjam dikembalikan stoknya
            if ($loan->status === 'Dipinjam') {
                $loan->book()->increment('stok');
            }
            $loan->delete();
        });

        return response()->json(['message' => 'Peminjaman berhasil dihapus']);
    }

    // Mencari peminjaman, jika tidak ada kirim 404
    private function findLoan(int|string $id): Loan
    {
        $loan = Loan::find($id);

        if (! $loan) {
            abort(404, 'Peminjaman tidak ditemukan');
        }

        return $loan;
    }

    // Hanya pemilik peminjaman yang boleh lanjut
    private function findOwnedLoan(Request $request, int|string $id): Loan
    {
        $loan = $this->findLoan($id);

        if ($loan->user_id != $request->user()->id) {
            abort(403, 'Anda tidak memiliki izin untuk mengubah peminjaman ini');
        }

        return $loan;
    }
}