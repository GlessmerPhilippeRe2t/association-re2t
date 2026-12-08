/**
 * Limiteur de tentatives en mémoire (fenêtre glissante). Suffisant pour une API à une seule instance,
 * comme celle de RE2T sur le serveur IONOS ; les compteurs repartent de zéro au redémarrage.
 * Les clés sont des empreintes ou des identifiants, jamais une adresse e-mail en clair.
 */
export class Limiteur {
  private readonly essais = new Map<string, number[]>();

  constructor(
    private readonly maximum: number,
    private readonly fenetreMs: number,
  ) {}

  /** Vrai si la clé a déjà atteint le maximum dans la fenêtre. */
  estBloque(cle: string, maintenant = Date.now()): boolean {
    return this.recents(cle, maintenant).length >= this.maximum;
  }

  enregistrer(cle: string, maintenant = Date.now()): void {
    const liste = this.recents(cle, maintenant);
    liste.push(maintenant);
    this.essais.set(cle, liste);
  }

  effacer(cle: string): void {
    this.essais.delete(cle);
  }

  private recents(cle: string, maintenant: number): number[] {
    const liste = (this.essais.get(cle) ?? []).filter((t) => maintenant - t < this.fenetreMs);
    if (liste.length) this.essais.set(cle, liste);
    else this.essais.delete(cle);
    return liste;
  }
}
