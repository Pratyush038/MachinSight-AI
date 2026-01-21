import torch
import torch.nn as nn
import torch.optim as optim
import copy

class Client:
    def __init__(self, client_id, train_loader, device='cpu', task='classification'):
        self.client_id = client_id
        self.train_loader = train_loader
        self.device = device
        self.task = task
        # Use appropriate loss function based on task
        if task == 'regression':
            self.loss_fn = nn.MSELoss()  # For RUL prediction
        else:
            self.loss_fn = nn.CrossEntropyLoss()  # For classification
        
    def train(self, model, epochs=1, lr=0.01):
        """
        Receives global model, trains locally, and returns update.
        """
        model.to(self.device)
        model.train()
        optimizer = optim.SGD(model.parameters(), lr=lr, momentum=0.9)
        
        epoch_loss = []
        for epoch in range(epochs):
            batch_loss = []
            for batch_idx, (data, target) in enumerate(self.train_loader):
                data, target = data.to(self.device), target.to(self.device)
                # Ensure target is correct dtype for regression
                if self.task == 'regression':
                    target = target.float()
                optimizer.zero_grad()
                output = model(data)
                loss = self.loss_fn(output, target)
                loss.backward()
                optimizer.step()
                batch_loss.append(loss.item())
            epoch_loss.append(sum(batch_loss)/len(batch_loss))
            
        return model.state_dict(), sum(epoch_loss)/len(epoch_loss)

    def get_dataset_size(self):
        return len(self.train_loader.dataset)
