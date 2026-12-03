<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />
      <ion-tab-bar slot="bottom" class="app-tabbar">
        <ion-tab-button tab="dashboard" href="/tabs/dashboard">
          <ion-icon :icon="pieChartOutline" />
          <ion-label>Dashboard</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="transactions" href="/tabs/transactions">
          <ion-icon :icon="receiptOutline" />
          <ion-label>Transactions</ion-label>
        </ion-tab-button>

        <ion-tab-button
          tab="add"
          class="tab-add"
          aria-label="Add transaction"
          @click.prevent.stop="ui.openTransactionComposer()"
        >
          <span class="tab-add__button">
            <ion-icon :icon="add" aria-hidden="true" />
          </span>
          <ion-label>Add</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="budgets" href="/tabs/budgets">
          <ion-icon :icon="walletOutline" />
          <ion-label>Budgets</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="settings" href="/tabs/settings">
          <ion-icon :icon="settingsOutline" />
          <ion-label>Settings</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>

    <TransactionComposer />

    <ion-toast
      :class="['app-toast', `app-toast--${ui.toastColor}`]"
      :is-open="ui.toastOpen"
      :message="ui.toastMessage"
      :color="ui.toastColor"
      :icon="ui.toastColor === 'danger' ? alertCircleOutline : checkmarkCircleOutline"
      :duration="2400"
      position="top"
      @did-dismiss="ui.dismissToast()"
    />
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonTabs,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonLabel,
  IonIcon,
  IonToast,
} from "@ionic/vue";
import {
  add,
  alertCircleOutline,
  checkmarkCircleOutline,
  pieChartOutline,
  receiptOutline,
  settingsOutline,
  walletOutline,
} from "ionicons/icons";
import TransactionComposer from "@/components/TransactionComposer.vue";
import { useUiStore } from "@/stores/ui";

const ui = useUiStore();
</script>
