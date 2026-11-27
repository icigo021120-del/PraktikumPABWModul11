<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateBookRequest extends FormRequest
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
        'judul'        => ['sometimes', 'required', 'string', 'max:200'],
        'penulis'      => ['sometimes', 'required', 'string', 'max:100'],
        'penerbit'     => ['sometimes', 'required', 'string', 'max:100'],
        'tahun_terbit' => ['sometimes', 'required', 'integer', 'between:1900,' . date('Y')],
        'stok'         => ['sometimes', 'required', 'integer', 'min:0'],
        // Kirim file baru untuk mengganti sampul lama
        'cover'        => ['nullable', 'file', 'max:2048', 'mimes:jpg,jpeg,png'],
        // Kirim remove_cover=1 untuk menghapus sampul
        'remove_cover' => ['sometimes', 'boolean'],
    ];
}

public function messages(): array
{
    return [
        'tahun_terbit.between' => 'Tahun terbit harus antara 1900 sampai tahun ini.',
        'stok.integer'         => 'Stok harus berupa angka bulat.',
        'stok.min'             => 'Stok tidak boleh negatif.',
        'cover.max'            => 'Ukuran cover maksimal 2 MB.',
        'cover.mimes'          => 'Cover harus berformat jpg, jpeg, atau png.',
        'cover.uploaded'       => 'Cover gagal diunggah, periksa ukuran file.',
    ];
}
}
