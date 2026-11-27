<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreBookRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'judul' => ['required', 'string', 'max:200'],
            'penulis' => ['required', 'string', 'max:100'],
            'penerbit' => ['required', 'string', 'max:100'],
            'tahun_terbit' => ['required', 'integer', 'between:1900,' . date('Y')],
            'stok' => ['required', 'integer', 'min:0'],
            // Sampul opsional, maksimal 2 MB (2048 KB)
            'cover' => ['nullable', 'file', 'max:2048', 'mimes:jpg,jpeg,png'],
        ];
    }

    public function messages(): array
    {
        return [
            'tahun_terbit.between' => 'Tahun terbit harus antara 1900 sampai tahun ini.',
            'stok.integer' => 'Stok harus berupa angka bulat.',
            'stok.min' => 'Stok tidak boleh negatif.',
            'cover.max' => 'Ukuran cover maksimal 2 MB.',
            'cover.mimes' => 'Cover harus berformat jpg, jpeg, atau png.',
            'cover.uploaded' => 'Cover gagal diunggah, periksa ukuran file.',
        ];
    }
}
