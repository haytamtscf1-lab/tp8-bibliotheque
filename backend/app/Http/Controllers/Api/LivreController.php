<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLivreRequest;
use App\Http\Requests\UpdateLivreRequest;
use App\Http\Resources\LivreResource;
use App\Models\Livre;

class LivreController extends Controller
{
    public function index()
    {
        return LivreResource::collection(Livre::all());
    }

    public function store(StoreLivreRequest $request)
    {
        $livre = Livre::create($request->validated());

        return (new LivreResource($livre))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Livre $livre)
    {
        return new LivreResource($livre);
    }

       public function update(UpdateLivreRequest $request, Livre $livre)
    {
        $livre->update($request->validated());

        return new LivreResource($livre);
    }

    public function destroy(Livre $livre)
    {
        $livre->delete();

        return response()->json([
            'message' => 'Livre supprimé avec succès.',
        ], 200);
    }
}