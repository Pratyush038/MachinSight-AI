import torch
import copy
import numpy as np
from tqdm import tqdm

class Server:
    def __init__(self, model, test_loader, device='cpu', task='classification'):
        self.global_model = model
        self.test_loader = test_loader
        self.device = device
        self.task = task
        
    def aggregate(self, client_weights, client_sizes):
        """
        FedAvg aggregation.
        Attributes:
            client_weights: List of state_dicts from clients.
            client_sizes: List of dataset sizes (number of samples) for each client.
        """
        training_num = sum(client_sizes)
        averaged_weights = copy.deepcopy(client_weights[0])
        
        for k in averaged_weights.keys():
            averaged_weights[k] = torch.zeros_like(averaged_weights[k])
            
            for i in range(len(client_weights)):
                weight = client_sizes[i] / training_num
                averaged_weights[k] += client_weights[i][k] * weight
                
        self.global_model.load_state_dict(averaged_weights)
        
    def evaluate(self):
        """
        Evaluate global model on test set.
        Returns (test_loss, metric) where metric is accuracy for classification or MAE for regression.
        """
        self.global_model.to(self.device)
        self.global_model.eval()
        test_loss = 0
        metric_value = 0
        
        if self.task == 'regression':
            criterion = torch.nn.MSELoss(reduction='sum')
            mae_sum = 0
            
            with torch.no_grad():
                for data, target in self.test_loader:
                    data, target = data.to(self.device), target.to(self.device).float()
                    output = self.global_model(data)
                    test_loss += criterion(output, target).item()
                    mae_sum += torch.abs(output - target).sum().item()
            
            test_loss /= len(self.test_loader.dataset)  # MSE
            metric_value = mae_sum / len(self.test_loader.dataset)  # MAE
            
        else:  # classification
            criterion = torch.nn.CrossEntropyLoss(reduction='sum')
            correct = 0
            
            with torch.no_grad():
                for data, target in self.test_loader:
                    data, target = data.to(self.device), target.to(self.device)
                    output = self.global_model(data)
                    test_loss += criterion(output, target).item()
                    pred = output.argmax(dim=1, keepdim=True)
                    correct += pred.eq(target.view_as(pred)).sum().item()

            test_loss /= len(self.test_loader.dataset)
            metric_value = 100. * correct / len(self.test_loader.dataset)  # Accuracy
        
        return test_loss, metric_value
