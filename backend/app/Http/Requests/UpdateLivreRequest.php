<?php

namespace App\Http\Requests;

class UpdateLivreRequest extends StoreLivreRequest
{
    public function rules(): array
    {
        $rules = parent::rules();

        if ($this->isMethod('patch')) {
            foreach ($rules as $champ => $regles) {
                $rules[$champ] = ['sometimes', ...$regles];
            }
        }

        return $rules;
    }
}