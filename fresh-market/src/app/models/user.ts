export interface User {
  id?: number;
  idUser: number;
  nom: string;
  prenom: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
}