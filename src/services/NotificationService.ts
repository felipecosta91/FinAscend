import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { AccountPayable } from "../types/AccountPayable";

export class NotificationService {
  async init() {
    try {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.log("Permission not granted for notifications");
        return;
      }

      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });

      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
          name: "default",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#FF231F7C",
        });
      }
    } catch (error) {
      console.warn("Error initializing notification service:", error);
    }
  }

  async scheduleNotification(account: AccountPayable) {
    if (!account.id) return;
    if (account.status === "paid") return;

    await this.cancelNotification(account.id.toString());

    const [year, month, day] = account.dueDate.split("-").map(Number);
    const dateToTrigger = new Date(year, month - 1, day, 9, 0, 0);
    const now = Date.now();

    if (dateToTrigger.getTime() < now) {
      return;
    }

    const secondsUntilTrigger = Math.floor(
      (dateToTrigger.getTime() - now) / 1000,
    );

    const identifier = account.id.toString();

    await Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: "Conta a Vencer 📅",
        body: `A conta "${account.description}" vence hoje! Valor: R$ ${account.amount.toFixed(2)}`,
        data: { accountId: account.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: secondsUntilTrigger,
        repeats: false,
      },
    });
  }

  async cancelNotification(accountId: string) {
    await Notifications.cancelScheduledNotificationAsync(accountId);
  }

  async rescheduleAll(accounts: AccountPayable[]) {
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const account of accounts) {
      if (account.status === "unpaid") {
        await this.scheduleNotification(account);
      }
    }
  }

  async showPersistentNotification() {
    if (Platform.OS !== "android") return;

    const identifier = "steady_quick_action";

    await this.cancelNotification(identifier);

    await Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: "FinAscend",
        body: "Toque para adicionar uma nova despesa",
        sticky: true,
        autoDismiss: false,
        priority: Notifications.AndroidNotificationPriority.MAX,
        data: { action: "new_expense" },
      },
      trigger: null,
    });
  }
}

export const notificationService = new NotificationService();
