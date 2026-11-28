import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-create-group',
  templateUrl: './create-group.page.html',
  styleUrl: './create-group.page.scss',
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateGroupPage {}
