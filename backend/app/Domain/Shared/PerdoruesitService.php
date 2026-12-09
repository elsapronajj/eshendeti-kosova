
<?php

namespace App\Domain\Shared;

use App\Infrastructure\Shared\PacientiRepository;
use App\Models\User;
use InvalidArgumentException;

class PerdoruesitService
{
    public function __construct(private PacientiRepository $pacientet)
    {
    }

    public function regjistroPacientin(
        string $emri,
        string $email,
        string $fjalekalimi,
        string $numriPersonal
    ): array {
        $pacienti = $this->pacientet->gjejMeNumrinPersonal($numriPersonal);

        if ($pacienti === null) {
            throw new InvalidArgumentException('Nuk ka pacient me këtë numër personal.');
        }

        if (User::where('pacient_id', $pacienti->id)->exists()) {
            throw new InvalidArgumentException('Ky pacient e ka tashmë një llogari.');
        }

        return User::create([
            'name' => $emri,
            'email' => $email,
            'password' => $fjalekalimi,
            'roli' => 'pacient',
            'pacient_id' => $pacienti->id,
        ])->toArray();
    }
}
