export interface User {
  idUser: number;
  nom: string;
  prenom: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
}