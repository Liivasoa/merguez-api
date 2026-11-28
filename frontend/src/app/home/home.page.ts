import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronForwardOutline, peopleOutline } from 'ionicons/icons';

interface GroupCard {
  id: string;
  name: string;
  description: string;
  memberCount: number;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonContent, IonHeader, IonIcon, IonTitle, IonToolbar],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  readonly groups: GroupCard[] = [
    {
      id: 'grappling-club',
      name: 'Grappling Club',
      description: 'Le groupe de votre club',
      memberCount: 12,
    },
    {
      id: 'open-mat',
      name: 'Open Mat du jeudi',
      description: 'Les entraînements entre amis',
      memberCount: 8,
    },
    {
      id: 'competition-team',
      name: 'Équipe compétition',
      description: 'Préparation et suivi des rounds',
      memberCount: 6,
    },
  ];

  constructor() {
    addIcons({ chevronForwardOutline, peopleOutline });
  }
}
