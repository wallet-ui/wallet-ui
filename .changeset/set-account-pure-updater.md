---
'@wallet-ui/react': patch
---

Fix `setAccount` writing to storage inside its state updater, which logged "Cannot update a component while rendering a different component" in development once the provider had received another update.
