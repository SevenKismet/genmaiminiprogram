import {
	createSSRApp
} from "vue";
import App from "./App.vue";
import { setupMock } from './mock';

// 启用 Mock
setupMock();
export function createApp() {
	const app = createSSRApp(App);
	return {
		app,
	};
}
