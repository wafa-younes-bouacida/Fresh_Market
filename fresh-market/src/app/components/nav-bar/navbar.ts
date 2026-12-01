import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-nav-bar',
  imports: [RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './nav-bar.css',
})
export class NavBar {}
